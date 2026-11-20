import { Alert, CircularProgress, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { healthResponseSchema } from '@weddy/contracts';

const HealthPage = () => {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await fetch('/api/health');
      const body: unknown = await response.json();
      console.log(body);
      return healthResponseSchema.parse(body);
    },
  });

  if (health.isPending) {
    return <CircularProgress />;
  }

  if (health.isError) {
    return <Alert severity="error">Error fetching health</Alert>;
  }
  console.log(health.data);
  return (
    <Stack spacing={2} sx={{ p: 4 }}>
      <Typography variant="h5">Weddy</Typography>
      <Alert severity={health.data.mongo === 'up' ? 'success' : 'warning'}>
        Mongo: {health.data.mongo}
      </Alert>
    </Stack>
  );
};

export default HealthPage;
