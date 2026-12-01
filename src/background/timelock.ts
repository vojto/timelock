import {
  Buffer,
  defaultChainInfo,
  defaultChainUrl,
  HttpChainClient,
  roundAt,
  timelockDecrypt,
  timelockEncrypt,
} from "tlock-js"
import type { LockedBlob, SiteData } from "../shared/types.ts"

/*
 * Locks a site's login so it can't be read before a given time. Used by locker.ts.
 * It relies on drand, a public network that publishes one numbered "round" every 3 seconds.
 * Data locked for a round opens only with that round's signature, which does not exist
 * anywhere until the round's time comes.
 *
 * Locking works offline. Unlocking needs internet, to fetch the signature.
 */

// The chain's fixed details are built in, so locking never has to wait for the network.
const client = new HttpChainClient({
  baseUrl: defaultChainUrl,
  info: async () => defaultChainInfo,
})

/** Encrypts `data` so it opens at `time` (epoch ms). A time in the past opens right away. */
export async function lock(data: SiteData, time: number): Promise<LockedBlob> {
  const round = roundAt(time, defaultChainInfo)
  const ciphertext = await timelockEncrypt(round, Buffer.from(JSON.stringify(data)), client)
  return { round, ciphertext }
}

/** Fails if the blob's round has not been published yet. */
export async function unlock(blob: LockedBlob): Promise<SiteData> {
  const plaintext = await timelockDecrypt(blob.ciphertext, client)
  return JSON.parse(plaintext.toString())
}
