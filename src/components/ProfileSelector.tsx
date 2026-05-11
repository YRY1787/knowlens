import { PROFILE_OPTIONS, type UserProfile } from "../lib/profiles";

interface ProfileSelectorProps {
  value: UserProfile;
  onChange: (profile: UserProfile) => void;
}

export default function ProfileSelector(props: ProfileSelectorProps) {
  return (
    <section className="panel">
      <h2>1. Choose Profile</h2>
      <label htmlFor="profile-select">Profile</label>
      <select
        id="profile-select"
        value={props.value}
        onChange={(event) => props.onChange(event.target.value as UserProfile)}
      >
        {PROFILE_OPTIONS.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {profile.label}
          </option>
        ))}
      </select>
      <p>{PROFILE_OPTIONS.find((profile) => profile.id === props.value)?.description}</p>
    </section>
  );
}
