import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, Link, Outlet, RouterProvider } from "react-router"
import { describe, expect, it } from "vitest"
import { useFokusHovedinnholdVedNavigasjon } from "./useFokusHovedinnholdVedNavigasjon"

function Rot() {
  useFokusHovedinnholdVedNavigasjon()
  return <Outlet />
}

function Side({ tekst, lenke }: { tekst: string; lenke?: string }) {
  return (
    <main id="maincontent" tabIndex={-1}>
      <h1>{tekst}</h1>
      {lenke && <Link to={lenke}>Neste</Link>}
    </main>
  )
}

function renderRuter() {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        Component: Rot,
        children: [
          { index: true, element: <Side tekst="Første" lenke="/neste" /> },
          { path: "neste", element: <Side tekst="Andre" /> },
        ],
      },
    ],
    { initialEntries: ["/"] },
  )
  render(<RouterProvider router={router} />)
}

describe("useFokusHovedinnholdVedNavigasjon", () => {
  it("flytter ikke fokus ved første lasting", () => {
    renderRuter()
    expect(screen.getByRole("main")).not.toHaveFocus()
  })

  it("flytter fokus til hovedinnholdet etter navigasjon", async () => {
    renderRuter()
    await userEvent.setup().click(screen.getByRole("link", { name: "Neste" }))
    expect(await screen.findByRole("heading", { name: "Andre" })).toBeVisible()
    expect(screen.getByRole("main")).toHaveFocus()
  })
})

