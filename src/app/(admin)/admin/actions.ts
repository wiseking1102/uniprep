"use server";
import { revalidatePath } from "next/cache";
import { createAdminSupabase, getCurrentUser } from "@/lib/supabase/server";
import type { AdminRole } from "@/features/admin/access";
async function guard(allowed:AdminRole[]) {
 const user=await getCurrentUser(); if(!user) throw new Error("Sign in required.");
 const supabase=createAdminSupabase();
 const {data,error}=await supabase.from("admin_roles").select("role").eq("user_id",user.id);
 if(error) throw new Error("Could not verify access.");
 const roles=(data??[]).map(row=>row.role as AdminRole);
 const role=(["admin","reviewer","editor"] as AdminRole[]).find(item=>roles.includes(item));
 if(!role||!allowed.includes(role)) throw new Error("Permission denied.");
 return {user,role,supabase};
}
async function audit(s:ReturnType<typeof createAdminSupabase>,actor:string,action:string,type:string,id:string|null,target:string|null,metadata:Record<string,unknown>={}) {
 const {error}=await s.from("admin_audit_logs").insert({actor_id:actor,action,entity_type:type,entity_id:id,target_user_id:target,metadata});
 if(error) throw new Error("Audit log failed: "+error.message);
}
export async function setQuestionStatusAction(fd:FormData) {
 const {user,role,supabase}=await guard(["admin","reviewer","editor"]);
 const id=String(fd.get("question_id")??""),status=String(fd.get("status")??"");
 const allowed:Record<AdminRole,string[]>={editor:["draft","in_review"],reviewer:["in_review","approved","retired"],admin:["draft","in_review","approved","published","retired"]};
 if(!id||!allowed[role].includes(status)) throw new Error("Invalid status.");
 const {data:current,error:readError}=await supabase.from("questions").select("status").eq("id",id).single();
 if(readError||!current) throw new Error("Question not found.");
 if(status==="published"&&current.status!=="approved") throw new Error("Approve the question before publishing it.");
 const patch:{status:string;published_at?:string|null}={status}; if(status==="published") patch.published_at=new Date().toISOString(); if(status==="draft") patch.published_at=null;
 const {error}=await supabase.from("questions").update(patch).eq("id",id); if(error) throw new Error(error.message);
 await audit(supabase,user.id,"question.status_changed","question",id,null,{status}); revalidatePath("/admin/content"); revalidatePath("/practice");
}
export async function createExamTemplateAction(fd:FormData) {
 const {user,supabase}=await guard(["admin"]);
 const cycle=String(fd.get("cycle_id")??""),code=String(fd.get("code")??"").trim().toLowerCase(),name=String(fd.get("name")??"").trim(),minutes=Number(fd.get("duration_minutes")),count=Number(fd.get("question_count"));
 if(!cycle||!/^[a-z0-9-]{3,60}$/.test(code)||!name||!Number.isInteger(minutes)||minutes<1||minutes>600||!Number.isInteger(count)||count<1||count>300) throw new Error("Check the template details.");
 const {data,error}=await supabase.from("exam_templates").insert({cycle_id:cycle,code,name,duration_seconds:minutes*60,question_count:count,options_per_question:4,config:{},is_active:false,is_sample:true,notes:String(fd.get("notes")??"").trim()||null}).select("id").single();
 if(error) throw new Error(error.message); await audit(supabase,user.id,"exam_template.created","exam_template",data.id,null,{code,count,minutes}); revalidatePath("/admin/exams");
}
export async function toggleExamTemplateAction(fd:FormData) {
 const {user,supabase}=await guard(["admin"]); const id=String(fd.get("template_id")??""),active=String(fd.get("active"))==="true"; if(!id) throw new Error("Template required.");
 if(active){const {data,error}=await supabase.from("exam_templates").select("cycle_id").eq("id",id).single();if(error||!data)throw new Error("Template not found.");const {error:off}=await supabase.from("exam_templates").update({is_active:false}).eq("cycle_id",data.cycle_id);if(off)throw new Error(off.message);}
 const {error}=await supabase.from("exam_templates").update({is_active:active}).eq("id",id);if(error)throw new Error(error.message);
 await audit(supabase,user.id,active?"exam_template.activated":"exam_template.deactivated","exam_template",id,null);revalidatePath("/admin/exams");revalidatePath("/mock");
}
export async function setReportStatusAction(fd:FormData) {
 const {user,supabase}=await guard(["admin","reviewer"]);const id=String(fd.get("report_id")??""),status=String(fd.get("status")??"");if(!id||!["open","resolved","dismissed"].includes(status))throw new Error("Invalid report status.");
 const {error}=await supabase.from("question_reports").update({status}).eq("id",id);if(error)throw new Error(error.message);await audit(supabase,user.id,"question_report.status_changed","question_report",id,null,{status});revalidatePath("/admin/reports");
}
export async function setUserBanAction(fd:FormData) {
 const {user,supabase}=await guard(["admin"]);const id=String(fd.get("user_id")??""),banned=String(fd.get("banned"))==="true";if(!id||id===user.id)throw new Error("You cannot suspend your own account.");
 const {error}=await supabase.auth.admin.updateUserById(id,{ban_duration:banned?"876000h":"none"});if(error)throw new Error(error.message);await audit(supabase,user.id,banned?"user.suspended":"user.restored","user",id,id);revalidatePath("/admin/users");
}
export async function setRecoveryEmailAction(fd:FormData) {
 const {user,supabase}=await guard(["admin"]);const id=String(fd.get("user_id")??""),email=String(fd.get("recovery_email")??"").trim().toLowerCase();
 if(!id||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error("Enter a valid recovery email.");
 const {data,error:authError}=await supabase.auth.admin.getUserById(id);if(authError||!data.user)throw new Error("User not found.");if(data.user.email?.toLowerCase()===email)throw new Error("Use a different email from the primary address.");
 const {error}=await supabase.from("user_recovery_contacts").upsert({user_id:id,email,verified_at:null,updated_by:user.id,updated_at:new Date().toISOString()});if(error)throw new Error(error.message);
 await audit(supabase,user.id,"user.recovery_contact_updated","user",id,id,{email,verified:false});revalidatePath("/admin/users");
}
export async function setAdminRoleAction(fd:FormData) {
 const {user,supabase}=await guard(["admin"]);const id=String(fd.get("user_id")??""),role=String(fd.get("role")??""),operation=String(fd.get("operation")??"add");
 if(!id||!["admin","reviewer","editor"].includes(role))throw new Error("Choose a valid user and role.");
 const {data,error:authError}=await supabase.auth.admin.getUserById(id);if(authError||!data.user)throw new Error("User account not found.");
 if(operation==="remove"){
  if(role==="admin"&&id===user.id){const {count}=await supabase.from("admin_roles").select("user_id",{count:"exact",head:true}).eq("role","admin");if((count??0)<=1)throw new Error("The last admin cannot remove their own access.");}
  const {error}=await supabase.from("admin_roles").delete().eq("user_id",id).eq("role",role);if(error)throw new Error(error.message);
 }else{const {error}=await supabase.from("admin_roles").upsert({user_id:id,role},{onConflict:"user_id,role"});if(error)throw new Error(error.message);}
 await audit(supabase,user.id,operation==="remove"?"admin_role.removed":"admin_role.granted","admin_role",id,id,{role});revalidatePath("/admin/settings");
}
