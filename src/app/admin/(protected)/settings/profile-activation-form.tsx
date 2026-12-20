import { setProfileActive } from "./actions";

export function ProfileActivationForm({
  profileId,
  active,
}: {
  profileId: string;
  active: boolean;
}) {
  return (
    <form action={setProfileActive}>
      <input type="hidden" name="profileId" value={profileId} />
      <input type="hidden" name="active" value={String(!active)} />
      <button className={`text-xs font-bold ${active ? "text-red-800" : "text-green-800"}`}>
        {active ? "Deactivate" : "Activate"}
      </button>
    </form>
  );
}
