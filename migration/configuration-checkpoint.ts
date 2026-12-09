import { setConfigurationBridge } from "../ts/util/configuration-bridge"
import type { ConfigurationBridge } from "../ts/util/configuration-bridge"
import { CONFIG, RESETCONFIG } from "../ts/functions/CONFIG"
import CONFIGURE from "../ts/functions/CONFIGURE"
import COUNTRY from "../ts/functions/COUNTRY"
import CURRENCYCODE from "../ts/functions/CURRENCYCODE"
import CURRENCYSYMBOL from "../ts/functions/CURRENCYSYMBOL"
import DECIMALSEPARATOR from "../ts/functions/DECIMALSEPARATOR"
import GROUPINGSEPARATOR from "../ts/functions/GROUPINGSEPARATOR"
import GROUPINGSIZE from "../ts/functions/GROUPINGSIZE"
import LANGUAGE from "../ts/functions/LANGUAGE"
import LOCALE from "../ts/functions/LOCALE"
import TIMEZONE from "../ts/functions/TIMEZONE"

export function configurationCheckpoint(legacy: ConfigurationBridge) {
  setConfigurationBridge(legacy)
  return Object.freeze({
    CONFIG, CONFIGURE, RESETCONFIG, COUNTRY, CURRENCYCODE, CURRENCYSYMBOL,
    DECIMALSEPARATOR, GROUPINGSEPARATOR, GROUPINGSIZE, LANGUAGE, LOCALE, TIMEZONE,
  })
}
