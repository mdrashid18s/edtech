"use server";

import type { ActionState } from "@edutech/shared/types";
import { AuthActions, ProfileActions } from "@edutech/shared/server";
import { portal } from "@/lib/portal";

// Same shared handlers as the student site, bound to the teacher portal.
const auth = new AuthActions(portal);
const profile = new ProfileActions(portal);

export async function loginAction(_: ActionState, form: FormData) {
  return auth.login(form);
}

export async function logoutAction() {
  return auth.logout();
}

export async function forgotPasswordAction(_: ActionState, form: FormData) {
  return auth.forgotPassword(form);
}

export async function resetPasswordAction(_: ActionState, form: FormData) {
  return auth.resetPassword(form);
}

export async function updateProfileAction(_: ActionState, form: FormData) {
  return profile.update(form);
}

export async function changePasswordAction(_: ActionState, form: FormData) {
  return profile.changePassword(form);
}

export async function uploadAvatarAction(_: ActionState, form: FormData) {
  return profile.uploadAvatar(form);
}
