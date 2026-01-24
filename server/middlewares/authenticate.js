import jwt from "jsonwebtoken";

const userAuthenticator = (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return res
      .status(401)
      .json({ message: "No token provided, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      isAdmin: false,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token is not valid" });
  }
};

const adminAuthenticator = (req, res, next) => {
  const token = req.cookies && req.cookies.admin_token;
  if (!token) {
    return res
      .status(401)
      .json({ message: "No token provided, authorization denied",isAdmin: false });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      isAdmin: true,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token is not valid" });
  }
};

const authenticator = (req, res, next) => {
  const token = req.cookies && req.cookies.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = {
        id: decoded.id,
        isAdmin: false,
      };
      next();
    } catch(err) {
      return res.status(401).json({ message: "Token is not valid" });
    }
  } else {
    next();
  }
};

const authenticate = (req, res, next) => {
  let token = null;
  let isAdmin = false;

  if (req.cookies && req.cookies.admin_token) {
    token = req.cookies.admin_token;
    isAdmin = true;
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
    isAdmin = false;
  }

  if (!token) {
    return res
      .status(401)
      .json({ message: "No token provided, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      isAdmin: isAdmin,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token is not valid" });
  }
};

export { userAuthenticator, authenticator, adminAuthenticator, authenticate };
