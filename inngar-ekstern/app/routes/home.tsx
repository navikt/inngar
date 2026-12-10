import type { Route } from "./+types/home"
import {
  bliKontaktet,
  getKanStarteOppfolgingEkstern,
  startOppfolging,
  type KanStarteOppfolgingEkstern,
} from "~/api/veilarboppfolging"
import { apps } from "common"
import { getOboToken } from "common/server"
import { KanStarteOppfolgingPage } from "~/startOppfolging/KanStarteOppfolgingPage"
import { redirect } from "react-router"

const sidetitler: Record<KanStarteOppfolgingEkstern, string> = {
  JA: "Be om arbeidsrettet oppfølging",
  JA_MED_MANUELL_GODKJENNING_PGA_UNDER_18:
    "Du må ha samtykke for å kunne motta arbeidsrettet oppfølging",
  JA_MED_MANUELL_GODKJENNING_PGA_IKKE_BOSATT:
    "Mangler informasjon om lovlig opphold",
  JA_MED_MANUELL_GODKJENNING_PGA_DNUMMER_IKKE_EOS:
    "Mangler informasjon om lovlig opphold",
  ALLEREDE_UNDER_OPPFOLGING: "Du mottar allerede arbeidsrettet oppfølging",
  DOD: "Feil i folkeregisterstatus",
  IKKE_LOVLIG_OPPHOLD: "Du har ikke lovlig opphold",
  UKJENT_STATUS_FOLKEREGISTERET: "Ukjent status i Folkeregisteret",
  INGEN_STATUS_FOLKEREGISTERET: "Mangler informasjon i Folkeregisteret",
}

export function meta({ loaderData }: Route.MetaArgs) {
  const tittel =
    loaderData && "data" in loaderData
      ? sidetitler[loaderData.data.oppfolging.kanStarteOppfolgingEkstern]
      : "Noe gikk galt"
  return [{ title: `${tittel} – Nav` }]
}

export const loader = async (args: Route.LoaderArgs) => {
  const tokenOrResponse = await getOboToken(
    args.request,
    apps.veilarboppfolging,
  )
  if (tokenOrResponse.ok == true) {
    return getKanStarteOppfolgingEkstern(tokenOrResponse.token)
  } else {
    throw Error(`Klarte ikke hente oppfølgingsstatus: 
            Status: ${tokenOrResponse.errorResponse.status}, 
            StatusText: ${tokenOrResponse.errorResponse.statusText}`)
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <KanStarteOppfolgingPage kanStarteOppfolging={loaderData} />
}

export const action = async (args: Route.ActionArgs) => {
  const formData = await args.request.formData()
  const intent = formData.get("intent")

  const tokenOrResponse = await getOboToken(
    args.request,
    apps.veilarboppfolging,
  )
  if (tokenOrResponse.ok != true) {
    throw Error(`Token-utveksling feilet: 
            Status: ${tokenOrResponse.errorResponse.status}, 
            StatusText: ${tokenOrResponse.errorResponse.statusText}`)
  }

  if (intent === "bliKontaktet") {
    const result = await bliKontaktet(tokenOrResponse.token)
    if (result.ok) {
      return redirect(`/blir-kontaktet?frist=${encodeURIComponent(result.body.frist)}`)
    } else {
      throw Error(`Klarte ikke sende bli-kontaktet-forespørsel: ${result.error}`)
    }
  } else {
    const result = await startOppfolging(tokenOrResponse.token)
    if (result.ok) {
      return redirect("/oppfolging-startet")
    } else {
      throw Error(`Klarte ikke starte oppfølging: ${result.error}`)
    }
  }
}
