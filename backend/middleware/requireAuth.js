const requireAuth = (req, res, next) => {
  try {
    const auth = req.auth();
    const userId = auth?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    // Make the verified Clerk user ID available to controllers.
    req.userId = userId;

    next();
  } catch (error) {
    console.error("Clerk authentication failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Authentication failed. Please sign in again.",
    });
  }
};

export default requireAuth;
