'use server';

import {SendPackageValues} from "@/app/send-package/page";

export async function sendPackageAction(data: SendPackageValues) {
  console.log('data: ', data);
  // Here you could insert the data into your database
}

