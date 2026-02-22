import { NextFunction, Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import { HttpStatusCode } from "@/types/http-exception";
import { responseSuccess } from "@/utils/helper";
import { getPresignedUploadUrl } from "@/lib/aws";


const handleGetPresignedUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user_id as number;

        const timestamp = Date.now();
        const key = `${userId}/${timestamp}.jpg`;
        const response = await getPresignedUploadUrl(key);
        responseSuccess({
            res,
            statusCode: HttpStatusCode.OK,
            message: "Presigned URL generated successfully",
            data: { url: response },
        });
    } catch (error) {
        next(error);
    }
}

export default {
    handleGetPresignedUrl
}
