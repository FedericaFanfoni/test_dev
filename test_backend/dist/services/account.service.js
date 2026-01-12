"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountService = void 0;
const errors_1 = require("../errors/errors");
const prisma_1 = require("../lib/prisma");
const supabase_1 = require("../lib/supabase");
const messages_1 = require("../utils/messages");
exports.accountService = {
    getById: async (id) => {
        const account = await prisma_1.prisma.account.findUnique({ where: { id } });
        if (!account) {
            throw new errors_1.NotFoundError(messages_1.Messages.ACCOUNT_NOT_FOUND);
        }
        return account;
    },
    getByEmail: async (email) => {
        const account = await prisma_1.prisma.account.findUnique({ where: { email } });
        if (!account) {
            throw new errors_1.NotFoundError(messages_1.Messages.ACCOUNT_NOT_FOUND);
        }
        return account;
    },
    // 1. Creazione un nome univoco
    // 2. Upload a Supabase Storage
    // 3. Ottenimento URL pubblico
    // 4. Aggiornamento account 
    uploadProfileImage: async (accountId, file) => {
        const fileExt = file.originalname.split(".").pop();
        const fileName = `image-${accountId}-${Date.now()}.${fileExt}`;
        const filePath = `image/${fileName}`;
        const { error: uploadError } = await supabase_1.supabase.storage
            .from("profile_image")
            .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            upsert: true,
        });
        if (uploadError) {
            console.error(uploadError);
            throw new Error("Errore durante upload immagine");
        }
        const { data: publicUrlData } = supabase_1.supabase.storage
            .from("profile_image")
            .getPublicUrl(fileName);
        const imageUrl = publicUrlData.publicUrl;
        const account = await prisma_1.prisma.account.update({
            where: { id: accountId },
            data: { imageUrl },
            select: {
                id: true,
                imageUrl: true,
            },
        });
        return account.imageUrl;
    },
};
