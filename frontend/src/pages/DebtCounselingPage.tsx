import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  Card,
  CardContent,
  Chip,
  Tab,
  Tabs,
  CircularProgress,
  Stack,
  Alert,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  AccountBalance as AccountBalanceIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { AppIcons } from '../components/icons/AppIcons';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`debt-tabpanel-${index}`}
      aria-labelledby={`debt-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const DebtCounselingPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [debtData, setDebtData] = useState({
    totalDebt: '',
    monthlyIncome: '',
    monthlyExpenses: '',
    cropType: '',
    landSize: '',
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleInputChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDebtData({ ...debtData, [field]: event.target.value });
  };

  const handleAnalyzeDebt = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <AppIcons.DebtCounseling sx={{ fontSize: 48, color: 'primary.main' }} />
        </Box>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
          Debt Counseling & Management
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Get personalized financial guidance and debt management solutions tailored for farmers
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
            },
          }}
        >
          <Tab
            icon={<AssessmentIcon />}
            iconPosition="start"
            label="Debt Analysis"
          />
          <Tab
            icon={<AppIcons.Budget />}
            iconPosition="start"
            label="Budget Planning"
          />
          <Tab
            icon={<AccountBalanceIcon />}
            iconPosition="start"
            label="Financial Schemes"
          />
          <Tab
            icon={<InfoIcon />}
            iconPosition="start"
            label="Resources"
          />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={tabValue} index={0}>
        <Stack spacing={3}>
          <Typography variant="h5" gutterBottom>
            Debt Analysis & Assessment
          </Typography>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Financial Information
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  label="Total Debt Amount (₹)"
                  value={debtData.totalDebt}
                  onChange={handleInputChange('totalDebt')}
                  type="number"
                  sx={{ flex: 1, minWidth: 200 }}
                />
                <TextField
                  label="Monthly Income (₹)"
                  value={debtData.monthlyIncome}
                  onChange={handleInputChange('monthlyIncome')}
                  type="number"
                  sx={{ flex: 1, minWidth: 200 }}
                />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  label="Monthly Expenses (₹)"
                  value={debtData.monthlyExpenses}
                  onChange={handleInputChange('monthlyExpenses')}
                  type="number"
                  sx={{ flex: 1, minWidth: 200 }}
                />
                <TextField
                  label="Primary Crop Type"
                  value={debtData.cropType}
                  onChange={handleInputChange('cropType')}
                  sx={{ flex: 1, minWidth: 200 }}
                />
              </Box>
              <TextField
                label="Land Size (acres)"
                value={debtData.landSize}
                onChange={handleInputChange('landSize')}
                type="number"
                sx={{ maxWidth: 300 }}
              />
            </Stack>
            
            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleAnalyzeDebt}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <AppIcons.FinancialPlanning />}
              >
                {loading ? 'Analyzing...' : 'Analyze Debt'}
              </Button>
            </Box>
          </Paper>

          {/* Results Section */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Analysis Results
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Enter your financial information above and click "Analyze Debt" to get personalized recommendations.
            </Alert>
            
            <Stack spacing={2}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Debt-to-Income Ratio
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Analysis will appear here after submitting your information
                  </Typography>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recommended Actions
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Personalized recommendations will be displayed here
                  </Typography>
                </CardContent>
              </Card>
            </Stack>
          </Paper>
        </Stack>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Stack spacing={3}>
          <Typography variant="h5" gutterBottom>
            Budget Planning Tools
          </Typography>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Monthly Budget Planner
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create and manage your monthly budget with our specialized tools for farmers.
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Button variant="outlined" startIcon={<AppIcons.Budget />}>
                Create Budget Plan
              </Button>
            </Box>
          </Paper>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Seasonal Cash Flow
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Plan your cash flow around crop seasons and harvest cycles.
            </Typography>
          </Paper>
        </Stack>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Stack spacing={3}>
          <Typography variant="h5" gutterBottom>
            Government Financial Schemes
          </Typography>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Agricultural Credit Schemes
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              <Chip label="Crop Loan" color="primary" />
              <Chip label="KCC" color="secondary" />
              <Chip label="Self Help Groups" color="default" />
            </Stack>
            <Typography variant="body1" color="text.secondary">
              Explore available government schemes for agricultural credit and debt relief.
            </Typography>
          </Paper>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Debt Relief Programs
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Information about debt waiver schemes and restructuring options.
            </Typography>
          </Paper>
        </Stack>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Stack spacing={3}>
          <Typography variant="h5" gutterBottom>
            Financial Resources & Education
          </Typography>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Financial Literacy
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Learn about financial management, savings, and investment options.
            </Typography>
          </Paper>
          
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Expert Consultation
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Connect with financial advisors and agricultural credit specialists.
            </Typography>
          </Paper>
        </Stack>
      </TabPanel>
    </Container>
  );
};

export default DebtCounselingPage;
