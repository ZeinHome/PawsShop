"use client";

import { useEffect, useState } from "react";
import { authApi } from "@features/authentication";
import { useAuth, useTranslations } from "@shared";
import ProfileForm from "./ProfileForm";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { t } = useTranslations();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Older sessions may only contain a name and email.
  const partial = Boolean(
    user?.id && !user._id && !("defaultDeliveryMethod" in user),
  );

  useEffect(() => {
    if (!partial) return;
    let current = true;
    authApi
      .getMe()
      .then(({ user: full }) => {
        if (!current) return;
        if ((full?._id || full?.id) !== user.id)
          throw new Error("Profile mismatch");
        setUser((prev) =>
          prev === user
            ? { defaultDeliveryMethod: "", ...prev, ...full }
            : prev,
        );
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [partial, user, setUser, attempt]);

  if (!user) return null;
  if (partial && failed)
    return (
      <div className="profile-panel" role="alert">
        <p>{t("account.loadFailed")}</p>
        <button
          type="button"
          className="profile-action"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          {t("categoryMenu.retryLoadingCategories")}
        </button>
      </div>
    );
  if (partial)
    return (
      <div className="profile-loading" role="status">
        {t("account.loading")}
      </div>
    );

  async function save(changes) {
    const { user: updated } = await authApi.updateProfile(changes);
    if (!updated) throw new Error("Missing updated profile");
    setUser((prev) =>
      prev && (prev._id || prev.id) === (user._id || user.id)
        ? { ...prev, ...updated }
        : prev,
    );
    return { ...user, ...updated };
  }

  return <ProfileForm user={user} onSave={save} />;
}
