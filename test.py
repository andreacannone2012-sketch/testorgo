import asyncio
import os
import sys

from didupwrapper import AuthError, DiDUPClient, DiDUPError


async def main() -> None:
    async with DiDUPClient(
        os.environ["DIDUP_SCUOLA"],
        os.environ["DIDUP_USERNAME"],
        os.environ["DIDUP_PASSWORD"],
        auto_versione=True,
    ) as didup:
        print("media generale:", await didup.get_media_generale())
        voti = await didup.get_voti()
        print("voti totali:", len(voti))
        if voti:
            print("campi di un voto:", list(voti[0].model_dump().keys()))
        materie = {}
        for v in voti:
            materie.setdefault(v.pk_materia, v.des_materia)
        for pk, nome in materie.items():
            try:
                media = await didup.voti.media_per_materia(pk)
            except Exception as e:  # noqa: BLE001
                media = f"errore: {e}"
            print(" -", nome, "| media:", media)


try:
    asyncio.run(main())
except AuthError as e:
    print("AUTH ERROR (credenziali o login respinto):", e, "| status:", e.status_code)
    sys.exit(1)
except DiDUPError as e:
    print("DIDUP ERROR:", e, "| status:", e.status_code)
    sys.exit(1)
except Exception as e:  # noqa: BLE001
    print("ERRORE:", type(e).__name__, e)
    sys.exit(1)
