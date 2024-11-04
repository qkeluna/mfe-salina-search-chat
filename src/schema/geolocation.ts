import { z } from 'zod';

export const params = z.object({
  ip: z.string(),
  city: z.string(),
  region: z.string(),
  country: z.string(),
  country_name: z.string(),
  country_code: z.string(),
  country_code_iso3: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

export const LogsParams = z.object({
  logs_parameter: params.optional(),
});

export const IPInfoResponse = z.object({
  asn: z.string(),
  city: z.string(),
  continent_code: z.string(),
  country: z.string(),
  country_area: z.number(),
  country_calling_code: z.string(),
  country_capital: z.string(),
  country_code: z.string(),
  country_code_iso3: z.string(),
  country_name: z.string(),
  country_population: z.number(),
  country_tld: z.string(),
  currency: z.string(),
  currency_name: z.string(),
  in_eu: z.boolean(),
  ip: z.string(),
  languages: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  network: z.string(),
  org: z.string(),
  postal: z.string(),
  region: z.string(),
  region_code: z.string(),
  timezone: z.string(),
  utc_offset: z.string(),
  version: z.string(),
});
