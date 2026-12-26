export type TopicStatus='not-started'|'learning'|'revising'|'confident';
export interface Subject { id:string; name:string; examBoard:string; colour:string; createdAt:string }
export interface Topic { id:string; subjectId:string; title:string; specificationRef:string; status:TopicStatus; notes:string; updatedAt:string; source:'starter'|'custom' }
export interface ChallengeAttempt { date:string; answers:Record<string,number>; score:number; answered:number; completed:boolean; updatedAt:string }
export interface Backup { schemaVersion:2; exportedAt:string; app:'traecket-gcse-tracker'; subjects:Subject[]; topics:Topic[]; challengeAttempts:ChallengeAttempt[]; notes?:string }
export const STATUS_LABELS:Record<TopicStatus,string>={'not-started':'Not started',learning:'Learning',revising:'Revising',confident:'Confident'};
