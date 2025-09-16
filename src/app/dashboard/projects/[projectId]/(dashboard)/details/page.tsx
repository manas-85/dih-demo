'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PropertyList } from 'src/components/property-list';
import { PropertyListItem } from 'src/components/property-list-item';
import AvatarGroup from '@mui/material/AvatarGroup';
import Avatar from '@mui/material/Avatar';
import { SeverityPill } from 'src/components/severity-pill';

const owners = [
  {
    avatar: '/assets/avatars/avatar-anika-visser.png',
    name: 'Anika Visser',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Miron Vitold',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Miron Vitold',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Miron Vitold',
  },
];

const Details = () => {
  return (
    <Box sx={{ p: 3, minHeight: 'calc(100vh - 162px)' }}>
      <Typography
        variant="h5"
        sx={{ mb: 3 }}
      >
        Structural Transformation Project
      </Typography>
      <PropertyList>
        <PropertyListItem
          align="horizontal"
          label="Type:"
          value="Expansion"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Project Plan:"
          value="Build Out Project Plan"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Project Owner(s):"
          disableGutters
        >
          <AvatarGroup
            max={4}
            sx={{
              flexDirection: 'row',
              '& .MuiAvatar-root': {
                ml: 0,
              },
            }}
          >
            {owners.map((owner) => (
              <Avatar
                key={owner.name}
                src={owner.avatar}
                sx={{
                  height: 32,
                  width: 32,
                }}
              />
            ))}
          </AvatarGroup>
        </PropertyListItem>
        <PropertyListItem
          align="horizontal"
          label="Start Date:"
          value="08/23/2023"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Due Date:"
          value="01/02/2024"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Technology:"
          value="-"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Description:"
          value="-"
          disableGutters
        />
        <PropertyListItem
          align="horizontal"
          label="Status:"
          disableGutters
        >
          <SeverityPill color="info">Not Started</SeverityPill>
        </PropertyListItem>
      </PropertyList>
    </Box>
  );
};

export default Details;
