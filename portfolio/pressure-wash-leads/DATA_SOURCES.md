# Satellite pressure-wash lead-gen: verified data sources

Checked live on 2026-12-04.

## Aerial imagery (HCAD)

`https://arcweb.hcad.org/server/rest/services/Aerials/Image{YEAR}/ImageServer`

- Years available: 2013 through 2026, one flight per year.
- Comparison pair: **Image2026** (recent) vs **Image2024** (about 2 years earlier).
- Resolution: 0.1667 ft per pixel (2 inches), 3 bands (RGB).
- Coordinate system: EPSG 2278 (NAD83 Texas South Central, US feet), so
  driveway square footage can be measured directly in pixels x 0.0278 sq ft.

## Parcels and owners (HCAD)

`https://arcweb.hcad.org/server/rest/services/public/public_query/MapServer/0`

Fields: HCAD_NUM, owner, subdivision, address, city, zip, state_class,
appr_val, mkt_val, land_val, impr_val, legal_lines, Shape.
`state_class = 'A1'` is single-family residential.

This layer has the owner name and site address but **not** the mailing
address. Mailing addresses come from HCAD's public bulk account file at
`download.hcad.org` (real_acct), joined on HCAD_NUM. Any house where the two
do not match cleanly is marked unverified.

## Single-family parcel counts (state_class A1, subdivision name prefix)

| Subdivision prefix | A1 parcels |
|--------------------|-----------:|
| WESTBURY | 4,330 |
| COPPERFIELD | 4,153 |
| CLEAR LAKE CITY | 1,670 |
| OAK FOREST | 5,583 |
| MEYERLAND | 2,248 |

## Mail

Lob API (`api.lob.com`) is reachable. Needs your Lob API key; nothing is sent
without explicit batch approval.
