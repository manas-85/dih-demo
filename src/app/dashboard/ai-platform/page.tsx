'use client';

import { Box, Typography, Paper, IconButton, Tooltip } from '@mui/material';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt, faRefresh, faExpand, faCompress } from '@fortawesome/pro-light-svg-icons';

const Page = () => {
  const AugmentChatbotUrl = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL;
  const { setComponent } = useUI<UiContextType>();
  const searchParams = useSearchParams();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Get module from URL params (e.g., ?module=Athena+Insight)
  const module = searchParams.get('module') || 'Athena Insight';

  // Map module names to display titles
  const getModuleTitle = (moduleName: string) => {
    const titleMap: { [key: string]: string } = {
      'Athena Insight': 'Augment Insight',
      'Athenahub': 'Augment Hub',
      'Asset Detection': 'Assets Detection',
      'Safety Detection': 'Safety Detection',
    };
    return titleMap[moduleName] || 'AI Platform';
  };

  useEffect(() => {
    setComponent(<NavInfo title={getModuleTitle(module)} showProjectInfo={false} />);
  }, [setComponent, module]);

  const handleRefresh = () => {
    const iframe = document.getElementById('ai-platform-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  const handleOpenExternal = () => {
    // Open external URL with module parameter
    window.open(`${AugmentChatbotUrl}/Dashboard?module=${encodeURIComponent(module)}`, '_blank');
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  // Construct iframe URL with module parameter
  const iframeUrl = `${AugmentChatbotUrl}/Dashboard?embedded=true&source=dashboard&module=${encodeURIComponent(module)}`;
  console.log("********* iframeUrl *********", iframeUrl);
  return (
    <Box
      component='main'
      sx={{
        flexGrow: 1,
        height: 'calc(100vh - 100px)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header with controls */}
      {/* <Paper
        elevation={1}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: 0,
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h6' sx={{ fontWeight: 600 }}>
            🌐 AI Platform
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            https://platform.augmentgroup.ai
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Refresh">
            <IconButton onClick={handleRefresh} size="small">
              <FontAwesomeIcon icon={faRefresh} />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Open in new tab">
            <IconButton onClick={handleOpenExternal} size="small">
              <FontAwesomeIcon icon={faExternalLinkAlt} />
            </IconButton>
          </Tooltip>
          
          <Tooltip title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}>
            <IconButton onClick={toggleFullscreen} size="small">
              <FontAwesomeIcon icon={isFullscreen ? faCompress : faExpand} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper> */}

      {/* Loading indicator */}
      {/* {isLoading && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              border: '3px solid',
              borderColor: 'primary.main',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' },
              },
            }}
          />
          <Typography variant='body2' color='text.secondary'>
            Loading AI Platform...
          </Typography>
        </Box>
      )} */}

      {/* Iframe container */}
      <Box
        sx={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          ...(isFullscreen && {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            backgroundColor: 'background.paper',
          }),
        }}
      >
        <iframe
          id='ai-platform-iframe'
          src={iframeUrl}
          onLoad={handleIframeLoad}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            backgroundColor: '#ffffff',
          }}
          title='AI Platform'
          allow='camera; microphone; geolocation; clipboard-read; clipboard-write'
          sandbox='allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation'
        />
      </Box>

      {/* Fullscreen overlay controls */}
      {isFullscreen && (
        <Box
          sx={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 10000,
            display: 'flex',
            gap: 1,
          }}
        >
          <Tooltip title='Exit fullscreen'>
            <IconButton
              onClick={toggleFullscreen}
              sx={{
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                },
              }}
            >
              <FontAwesomeIcon icon={faCompress} />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
};

export default Page;
