'use client';

import React, { useCallback, useRef, useState } from 'react';
import PlusIcon from '@untitled-ui/icons-react/build/esm/Plus';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/components/seo';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useSettings } from 'src/lib/hooks/use-settings';

import LightGallery from 'lightgallery/react';
import { DocRowsV2 } from 'src/app/dashboard/locations/location-details/documents/location-documents/RowData/media-row-data-v2';

// import styles
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';

// import plugins if you need
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

const Page = () => {
  const settings = useSettings();

  const dynamicEl = DocRowsV2.filter(
    (item: any) => item.type === 'Image' || item.type === 'Video'
  ).map((item: any) => ({
    src: item.galleryImg,
    thumb: item.galleryImg,
    subHtml: item.field,
    id: item.id,
  }));

  const lightGallery = useRef<any>(null);
  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  usePageView();

  return (
    <>
      <Seo title="Dashboard: Blank" />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 8,
        }}
      >
        <Container maxWidth={settings.stretch ? false : 'xl'}>
          <Stack
            spacing={{
              xs: 3,
              lg: 4,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              spacing={4}
            >
              <div>
                <Typography variant="h4">Blank</Typography>
              </div>
              <div>
                <Stack
                  direction="row"
                  spacing={4}
                >
                  <Button
                    startIcon={
                      <SvgIcon>
                        <PlusIcon />
                      </SvgIcon>
                    }
                    variant="contained"
                  >
                    Action
                  </Button>
                </Stack>
              </div>
            </Stack>
            <Box
              sx={{
                borderColor: 'neutral.300',
                borderStyle: 'dashed',
                borderWidth: 1,
                height: 300,
                p: '4px',
              }}
            />
          </Stack>
        </Container>
      </Box>
      {/* {dynamicEl.map((data, index) => (
        <Stack key={index}>
          <p>ID {data.id}</p>
          <p>Src {data.src}</p>
          <p>Thumb {data.src}</p>
          <p>HTML {data.subHtml}</p>
        </Stack>
      ))} */}
      <button
        type="button"
        onClick={() => {
          lightGallery.current.openGallery(0);
        }}
      >
        Launch Gallery
      </button>

      <LightGallery
        onInit={onInit}
        addClass="lightGallery-Wrapper"
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        dynamicEl={dynamicEl}
      ></LightGallery>
    </>
  );
};

export default Page;
