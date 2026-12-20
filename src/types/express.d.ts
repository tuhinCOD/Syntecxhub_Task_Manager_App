import "express";

declare global {
	namespace Express {
		interface Request {
			auth?: {
				id?: string;
				email?: string;
				remember?: boolean;
				type?: string;
			} | null;
		}
	}
}
