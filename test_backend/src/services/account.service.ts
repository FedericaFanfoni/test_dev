import type { Account } from "@prisma/client";
import { accountRepository } from "../repositories/account.repository";
import { NotFoundError } from "../errors/errors";

import { supabase } from "../lib/supabase";
import { Messages } from "../utils/messages";

export class AccountService {
  async me(id: string) {
    const account = await accountRepository.getSafeAccountById(id);

    if (!account) {
      throw new NotFoundError(Messages.ACCOUNT_NOT_FOUND);
    }

    return account;
  }
  // 1. Creazione un nome univoco
  // 2. Upload a Supabase Storage
  // 3. Ottenimento URL pubblico
  // 4. Aggiornamento account
  async uploadProfileImage(id: string, file: Express.Multer.File) {
    const fileExt = file.originalname.split(".").pop();
    const fileName = `image-${id}-${Date.now()}.${fileExt}`;
    const filePath = `image/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("profile_image")
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      console.error(uploadError);
      throw new Error("Errore durante upload immagine");
    }

    const { data: publicUrlData } = supabase.storage
      .from("profile_image")
      .getPublicUrl(fileName);

    const imageUrl = publicUrlData.publicUrl;
    const account = await accountRepository.uploadProfileImage(id, imageUrl);

    return account.imageUrl;
  }
}

export const accountService = new AccountService();
