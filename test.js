import { Client } from "portaleargo-api";

const { SCUOLA, UTENTE, PASSWORD } = process.env;
if (!SCUOLA || !UTENTE || !PASSWORD) {
  console.error("Mancano SCUOLA, UTENTE o PASSWORD nelle variabili d'ambiente");
  process.exit(1);
}

try {
  const client = new Client({
    schoolCode: SCUOLA,
    username: UTENTE,
    password: PASSWORD,
  });
  await client.login();
  const d = client.dashboard;
  if (!d) throw new Error("dashboard assente dopo il login");

  console.log("mediaGenerale:", d.mediaGenerale);
  const { listaMaterie, ...materie } = d.mediaMaterie ?? {};
  console.log("materie con media:", Object.keys(materie).length);
  for (const [pk, m] of Object.entries(materie)) {
    const nome = d.listaMaterie?.find((s) => s.pk === pk)?.materia ?? pk;
    console.log(" -", nome, "| media:", m.mediaMateria, "| n.voti:", m.numVoti);
  }
  console.log("voti totali:", d.voti?.length);
  console.log("campi di un voto:", Object.keys(d.voti?.[0] ?? {}));
  console.log("tipi:", [...new Set(d.voti?.map((v) => `${v.codTipo}/${v.codVotoPratico}`))]);
} catch (e) {
  console.error("ERRORE:", e?.message ?? e);
  process.exit(1);
}
