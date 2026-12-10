 // TEMPORARY assignment stub. Replace with Member 1 JWT middleware during integration.
const stub = (role) => (req, res, next) => {
  const current = req.headers['x-user-role'];
  if (!['teacher', 'student'].includes(current))
    return res.status(401).json({ error: 'Login required (temporary demo role header)' });
  if (role && current !== role) return res.status(403).json({ error: 'Teacher access required' });
  req.user = {
    id: req.headers['x-user-id'] || (current === 'teacher' ? 'seed-teacher-1' : 'seed-student-1'),
    role: current,
  };
  next();
};
export const loggedIn = stub();
export const teacherOnly = stub('teacher');