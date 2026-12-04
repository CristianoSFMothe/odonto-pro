-- Normaliza os horários para o formato "HH:MM".
-- O perfil gravava "08:00h" e gerava "24:00h"/"24:30h", que não são horários válidos.

-- users.times: remove o sufixo "h", descarta horários >= 24:00, remove duplicados e ordena.
UPDATE "users"
SET "times" = COALESCE(
  (
    SELECT array_agg(slot ORDER BY slot)
    FROM (
      SELECT DISTINCT regexp_replace(t, 'h$', '') AS slot
      FROM unnest("times") AS t
    ) AS normalized
    WHERE slot < '24:00'
  ),
  ARRAY[]::TEXT[]
)
WHERE EXISTS (
  SELECT 1 FROM unnest("times") AS t WHERE t LIKE '%h' OR t >= '24:00'
);

-- appointments.time: mesmo formato, para casar com users.times no cálculo de slots bloqueados.
UPDATE "appointments"
SET "time" = regexp_replace("time", 'h$', '')
WHERE "time" LIKE '%h';
