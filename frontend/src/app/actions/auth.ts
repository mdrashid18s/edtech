"use server";

import type { ActionState } from "@edutech/shared/types";
import { AuthActions, ProfileActions } from "@edutech/shared/server";
import { portal } from "@/lib/portal";

// All logic lives in @edutech/shared; these are the student-site entry points.
const auth = new AuthActions(portal);
const profile = new ProfileActions(portal);

export async function loginAction(_: ActionState, form: FormData) {
  return auth.login(form);
}

export async function registerAction(_: ActionState, form: FormData) {
  return auth.register(form);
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

export async function logoutEverywhereAction() {
  await portal.requireUser();
  await (await portal.api()).auth.logoutAll().catch(() => undefined);
  return auth.logout();
}
