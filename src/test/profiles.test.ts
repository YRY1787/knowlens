import {
  CONTEXT_FIELDS_BY_PROFILE,
  getProfileCopy,
  PROFILE_OPTIONS,
  type UserProfile
} from "../lib/profiles";

test("defines the three approved user profiles", () => {
  expect(PROFILE_OPTIONS.map((profile) => profile.id)).toEqual([
    "individual",
    "small_team",
    "organization_agency"
  ]);
});

test("organization profile exposes the richest context model", () => {
  expect(CONTEXT_FIELDS_BY_PROFILE.organization_agency).toEqual([
    "purpose",
    "audience",
    "owner",
    "process",
    "sourceOfTruth",
    "lifecycle",
    "sensitivity"
  ]);
});

test("individual profile keeps fields lightweight", () => {
  expect(CONTEXT_FIELDS_BY_PROFILE.individual).toEqual([
    "purpose",
    "audience",
    "lifecycle",
    "sensitivity"
  ]);
});

test("profile copy is plain English", () => {
  const copy = getProfileCopy("small_team" satisfies UserProfile);
  expect(copy.findingTone).toContain("team");
  expect(copy.summaryLabel).toBe("Small Team Assessment");
});
