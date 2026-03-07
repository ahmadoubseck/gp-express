'use server';

import {SendPackageValues} from "@/app/send-package/page";

export async function sendPackageAction(data: SendPackageValues) {
  try {
    // TODO: Implement Firebase integration
    // await savePackageRequest(data);
    
    return { success: true, message: "Demande d'envoi enregistrée avec succès" };
  } catch (error) {
    console.error('Error saving package request:', error);
    return { success: false, message: "Une erreur est survenue" };
  }
}
