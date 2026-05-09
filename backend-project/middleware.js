function checkRole(role) {
    return (req, res, next) => {
        const userRole = req.user.role;

        if (userRole === role || userRole === "admin") {
            next(); 
        } else {
            return res.status(403).json({
                message: "Access denied"
            });
        }
    };
}
module.exports = checkRole;