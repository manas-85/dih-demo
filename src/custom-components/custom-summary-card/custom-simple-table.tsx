import React from 'react';
import {
  CardContent,
  Grid,
  Stack,
  Typography,
  Button,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Box,
  Avatar,
  Skeleton,
} from '@mui/material';
import { Scrollbar } from 'src/components/scrollbar';
import {
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';

interface Information {
  id: number;
  title: string;
  credential: string;
}
export interface CustomCardProps {
  loading: any;
  data: Information[];
  includeMap: boolean;
  avatarBackgroundColors: AvatarBackgroundColor[];
}

const CustomSimpleTable: React.FC<CustomCardProps> =  ({ loading, data, includeMap, avatarBackgroundColors }) => {
  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  return (
      <Grid container>
        <Grid
          xl={12}
          lg={12}
        >
          <Stack
            direction={'column'}
            flexGrow={1}
            gap={2}
          >
            <Stack sx={{ width: '100%' }}>
              <Scrollbar sx={{ height: 'calc(100dvh - 382px)' }}>
                <Table>
                  <TableBody>
                    {data.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {loading ? <Skeleton width={200} /> : item.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500 }}
                          >
                            {loading ? (
                              <Skeleton width={200} />
                            ) : item.title === 'Field Engineer' ||
                              item.title === 'Location Manager' ? (
                              <Box>
                                <Stack
                                  direction="row"
                                  gap={1}
                                  alignItems="center"
                                >
                                  <Avatar
                                    sx={{
                                      width: '25px',
                                      height: '25px',
                                      fontSize: '12px',
                                      backgroundColor:
                                      avatarBackgroundColors.find(
                                        (color) => color.id === item.id
                                      )?.color || '#FFFFFF',
                              
                                    }}
                                    {...stringAvatar(item.credential)}
                                  />
                                  {item.credential}
                                </Stack>
                              </Box>
                            ) : (
                              <>{item.credential}</>
                            )}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {includeMap && (
                  <Stack sx={{ width: '100%', mt: loading ? 0 : 2 }}>
                    {loading ? (
                      <Skeleton
                        width="100%"
                        height={250}
                      />
                    ) : (
                      <>
                        <iframe
                          src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=3758%20Alum%20Springs%20Rd,%20Danville,%20KY%2040422,%20United%20States+(My%20Business%20Name)&amp;t=&amp;z=18&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                          style={{
                            width: '100%',
                            height: '100%',
                            minHeight: '214px',
                            objectFit: 'cover',
                          }}
                          loading="eager"
                          frameBorder="0"
                        />
                      </>
                    )}
                  </Stack>
                )}
              </Scrollbar>
            </Stack>
          </Stack>
        </Grid>
      </Grid>
  );
};

export default CustomSimpleTable;
