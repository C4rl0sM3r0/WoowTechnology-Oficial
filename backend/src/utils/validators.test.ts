import { isFutureOrTodayDate, isValidStatus, isValidTime } from "./validators";

describe("Validaciones de citas", () => {
  test("debe validar estados correctos", () => {
    expect(isValidStatus("pendiente")).toBe(true);
    expect(isValidStatus("confirmada")).toBe(true);
    expect(isValidStatus("cancelada")).toBe(true);
  });

  test("debe rechazar estados incorrectos", () => {
    expect(isValidStatus("en proceso")).toBe(false);
    expect(isValidStatus("")).toBe(false);
  });

  test("debe validar horas permitidas", () => {
    expect(isValidTime("08:00")).toBe(true);
    expect(isValidTime("12:00")).toBe(true);
    expect(isValidTime("17:00")).toBe(true);
  });

  test("debe rechazar horas no permitidas", () => {
    expect(isValidTime("07:00")).toBe(false);
    expect(isValidTime("18:00")).toBe(false);
    expect(isValidTime("08:30")).toBe(false);
  });

  test("debe aceptar fecha de hoy o futura", () => {
    const today = new Date();
    const todayString = today.toISOString().split("T")[0];

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split("T")[0];

    expect(isFutureOrTodayDate(todayString)).toBe(true);
    expect(isFutureOrTodayDate(tomorrowString)).toBe(true);
  });

  test("debe rechazar fecha pasada", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toISOString().split("T")[0];

    expect(isFutureOrTodayDate(yesterdayString)).toBe(false);
  });
});