export function logServerError(label: string, error: unknown) {
  const name = error instanceof Error ? error.name : "error";
  console.error(label, name);
}

export function serverError() {
  return Response.json({ success: false, error: "Something went wrong" }, { status: 500 });
}
