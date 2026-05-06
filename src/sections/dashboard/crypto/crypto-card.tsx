import type { FC } from 'react';
import Image from 'next/image';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const brandBg: Record<string, string> = {
  Mastercard: '/assets/cards/card-mastercard-1.png',
  VISA: '/assets/cards/card-visa.png',
};

const brandIcon: Record<string, string> = {
  Mastercard: '/assets/logos/logo-mastercard.svg',
  VISA: '/assets/logos/logo-visa.svg',
};

interface CryptoCardProps {
  id: string;
  brand: string;
  cardNumber: string;
  expiryDate: string;
  holderName: string;
}

export const CryptoCard: FC<CryptoCardProps> = (props) => {
  const { brand, cardNumber, holderName, expiryDate, id, ...other } = props;

  return (
    <Box
      sx={{
        backgroundColor: 'primary.main',
        backgroundImage: `url("${brandBg[brand]}")`,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        py: 6,
        px: 4,
      }}
      {...other}
    >
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <Image src="/assets/contactless.svg" alt="" aria-hidden="true" width={24} height={24} unoptimized />
        <Box
          sx={{
            height: 32,
            position: 'relative',
            width: 48,
          }}
        >
          <Image alt="" aria-hidden="true" src={brandIcon[brand]} fill style={{ objectFit: 'contain' }} unoptimized />
        </Box>
      </Box>
      <Box
        sx={{
          mt: 6,
          mb: 3,
        }}
      >
        <Typography
          sx={{
            background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.8) 0%, #FFFFFF 100%)',
            backgroundClip: 'text',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.1em',
            lineHeight: '32px',
            textFillColor: 'transparent',
          }}
        >
          {cardNumber}
        </Typography>
      </Box>
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <Typography
            color="white"
            variant="body2"
          >
            Card holder name
          </Typography>
          <Typography
            color="white"
            sx={{
              fontSize: 16,
              fontWeight: 700,
              lineHeight: '24px',
              mt: 1,
              textShadow: '0px 1px 4px rgba(18, 109, 177, 0.58)',
            }}
          >
            {holderName}
          </Typography>
        </div>
        <Box sx={{ ml: 2 }}>
          <Typography
            color="white"
            variant="body2"
          >
            Expiry date
          </Typography>
          <Typography
            color="white"
            sx={{
              fontSize: 16,
              fontWeight: 700,
              lineHeight: '24px',
              mt: 1,
              textShadow: '0px 1px 4px rgba(18, 109, 177, 0.58)',
            }}
          >
            {expiryDate}
          </Typography>
        </Box>
        <Box sx={{ ml: 2 }}>
          <Image src="/assets/sim.svg" alt="" aria-hidden="true" width={40} height={24} unoptimized />
        </Box>
      </Box>
    </Box>
  );
};
