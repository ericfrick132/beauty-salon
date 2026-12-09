'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import { brand } from '@/app/(lib)/brand';

/**
 * Mail de contacto armado en el navegador, después de hidratar. Si el HTML trae una dirección de mail, Cloudflare
 * (Email Obfuscation) la reemplaza e inyecta /cdn-cgi/.../email-decode.min.js sin async ni defer, que bloqueaba el
 * primer pintado en todas las páginas (Lighthouse mobile). Antes de hidratar se ve el texto alternativo.
 * El JSON-LD sigue llevando el mail: Cloudflare no toca el contenido de los <script>.
 */
export default function EmailLink({
  sx,
  style,
  fallback = 'Escribinos por mail',
}: {
  sx?: SxProps<Theme>;
  style?: CSSProperties;
  fallback?: string;
}) {
  const [address, setAddress] = useState<string | null>(null);
  useEffect(() => {
    setAddress(brand.support_email);
  }, []);
  return (
    <Box component="a" href={address ? `mailto:${address}` : undefined} sx={sx} style={style}>
      {address ?? fallback}
    </Box>
  );
}
