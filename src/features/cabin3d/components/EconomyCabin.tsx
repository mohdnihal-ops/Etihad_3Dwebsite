import {
  PremiumEconomyCabin,
  type PremiumEconomyCabinProps,
} from '@/features/cabin3d/components/PremiumEconomyCabin'
import ECONOMY_SEAT_POSES from '@/features/cabin3d/economySeatPoses.json'

/** 3-3 Economy. Shares the instanced seat rendering, picking and recline logic with Premium Economy. */
export function EconomyCabin(props: Omit<PremiumEconomyCabinProps, 'poses' | 'isEconomy'>) {
  return <PremiumEconomyCabin {...props} isEconomy poses={ECONOMY_SEAT_POSES} />
}
