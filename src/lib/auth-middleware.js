import { getToken } from "next-auth/jwt";
import LogsRepository from "../../server/repository/logs.repository";

export const withAuthMiddleware = (handler) => async (req, res) => {

    const allowedMethods = ["GET", "POST", "PUT", "DELETE"];
    if (!allowedMethods.includes(req.method)) {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!token || !token.tenantId) {
        return res.status(401).json({ error: "User unauthorized" });
    }

    try {
        const result = await handler(req, res, token);
        // Don't return here if the handler already sent a response
        if (!res.headersSent) {
            return res.status(200).json(result ?? "");
        }
    } catch (error) {
        const logRepository = new LogsRepository(token);
        logRepository.saveErrorLog({ url: req.url, method: req.method, exception: error.message });
        console.log(error)
        return res.status(500).json({ error: error.message });
    }
};