// TEMPORARY assignment stub. Replace with Member 1 JWT middleware during integration.
export function teacherOnly(req,res,next){if(req.headers['x-user-role']!=='teacher')return res.status(403).json({error:'Teacher access required (temporary demo role header)'});req.user={id:req.headers['x-user-id']||'demo-teacher',role:'teacher'};next();}
