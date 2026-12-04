import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import App from "./App.jsx";
import { dataKey, PROFILES_KEY } from "./lib/storage.js";
import { monthLabel, shiftMonth, todayISO } from "./lib/dates.js";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal("matchMedia", () => ({
    matches: false, addEventListener() {}, removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function createProfile(user, name) {
  await user.click(screen.getByRole("button", { name: "new profile" }));
  await user.type(screen.getByPlaceholderText("your name"), name);
  await user.click(screen.getByRole("button", { name: "Start" }));
  await user.click(await screen.findByRole("button", { name: "skip" }));
}

it("tracks a habit, task, photo, food and focus review, then restores them after a reload", async () => {
  const user = userEvent.setup();
  const { container, unmount } = render(<App />);
  await createProfile(user, "Tester");

  await user.click(screen.getByRole("button", { name: "add habit" }));
  await user.type(screen.getByPlaceholderText("e.g. stretch, read, drink water"), "Read{Enter}");
  const habit = screen.getAllByRole("button", { name: /^Read —/ }).at(0);
  await user.click(habit);
  expect(habit).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByRole("button", { name: "Tasks" }));
  await user.click(screen.getByRole("button", { name: "add task" }));
  await user.type(screen.getByPlaceholderText("what needs doing?"), "Write tests{Enter}");
  await user.click(screen.getByRole("button", { name: "Mark task done: Write tests" }));
  await user.click(screen.getByRole("button", { name: "done" }));
  expect(screen.getByRole("button", { name: "Mark task not done: Write tests" })).toBeVisible();

  await user.click(screen.getByRole("button", { name: "Photos" }));
  const initialDate = todayISO();
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByText(monthLabel(shiftMonth(initialDate, 1)))).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Previous month" }));
  expect(screen.getByText(monthLabel(initialDate))).toBeVisible();
  await user.upload(container.querySelector('input[type="file"]'), new File(["picture"], "day.png", { type: "image/png" }));
  await user.type(await screen.findByPlaceholderText("add a note…"), "My day");

  await user.click(screen.getByRole("button", { name: "Diet" }));
  await user.type(screen.getByPlaceholderText(/what did you eat/), "fried egg{Enter}");
  expect(screen.getByText("~90 kcal")).toBeVisible();

  await user.click(screen.getByRole("button", { name: "Hours" }));
  await user.click(screen.getByRole("button", { name: "add hour" }));
  await user.type(screen.getByPlaceholderText(/what is this hour for/), "Finish review{Enter}");
  await user.type(screen.getByPlaceholderText("one or two honest sentences…"), "Finished the plan");
  await user.click(screen.getByRole("button", { name: "mark reviewed" }));

  expect(JSON.parse(localStorage.getItem(dataKey("Tester")))).toMatchObject({
    tasks: [{ name: "Write tests", done: true }],
    diet: { [initialDate]: [{ name: "fried egg", calories: 90 }] },
    hours: { [initialDate]: [{ title: "Finish review", review: "Finished the plan", done: true }] },
  });
  unmount();
  render(<App />);
  expect(await screen.findByRole("button", { name: /Read — .*, done/ })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Photos" }));
  expect(await screen.findByDisplayValue("My day")).toBeVisible();

  await user.click(screen.getByRole("button", { name: "Switch profile" }));
  await createProfile(user, "Second");
  expect(screen.queryByRole("button", { name: /Read —/ })).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(dataKey("Tester"))).habits[0].name).toBe("Read");
});

it("reports a failed save and clears the warning after a later successful write", async () => {
  const user = userEvent.setup();
  render(<App />);
  await createProfile(user, "Tester");
  const original = Storage.prototype.setItem;
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  let blocked = true;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (key, value) {
    if (blocked && key === dataKey("Tester")) throw new DOMException("Quota", "QuotaExceededError");
    return original.call(this, key, value);
  });
  await user.click(screen.getByRole("button", { name: "add habit" }));
  await user.type(screen.getByPlaceholderText("e.g. stretch, read, drink water"), "Read{Enter}");
  expect(await screen.findByRole("alert")).toHaveTextContent("Changes aren’t saved");
  blocked = false;
  await user.click(screen.getAllByRole("button", { name: /^Read —/ }).at(0));
  await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
  expect(errors).toHaveBeenCalled();
});

it("does not enter a new profile if its creation was not persisted", async () => {
  const user = userEvent.setup();
  render(<App />);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (key, value) {
    if (key === PROFILES_KEY) throw new DOMException("Quota", "QuotaExceededError");
    return original.call(this, key, value);
  });
  await user.click(screen.getByRole("button", { name: "new profile" }));
  await user.type(screen.getByPlaceholderText("your name"), "Tester");
  await user.click(screen.getByRole("button", { name: "Start" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t save this profile");
  expect(screen.queryByRole("button", { name: "Habits" })).not.toBeInTheDocument();
});
