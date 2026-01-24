import mongoSanitize from 'mongo-sanitize';
import xss from 'xss';

export default (req, res, next) => {
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = xss(mongoSanitize(req.body[key]));
      }
    }
  }
  next();
};