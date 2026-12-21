// Bella. 18 Dec: repeat testing is very good news. show it and never mix internal with outside.
import { describe, expect, it } from "vitest";
import { repeatUsers } from "@/components/CameBack";

describe("repeat testers", () => {
  it("counts who came back from the notes themselves", () => {
    const people = repeatUsers();
    expect(people.map((p) => p.who).sort()).toEqual(["@duc-34", "@elodie", "Delia", "Shane"]);
    expect(people.find((p) => p.who === "@duc-34")).toMatchObject({ internal: true, notes: 4 });
    expect(people.filter((p) => !p.internal)).toHaveLength(2);
  });
});

describe("a note sent twice", () => {
  it("is not counted as coming back", () => {
    expect(repeatUsers().map((p) => p.who)).not.toContain("@aratagandesblood");
  });
});
