import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend);

export default function DashboardCharts({ data, t }) {
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: t('monthlyDonations'),
      data: data.donationTrend.map((item) => item.value),
      borderColor: '#c62828',
      backgroundColor: 'rgba(198,40,40,0.2)'
    }]
  };

  const inventoryChart = {
    labels: data.bloodGroupDistribution.map((item) => item.label),
    datasets: [{
      label: t('bloodUnits'),
      data: data.bloodGroupDistribution.map((item) => item.value),
      backgroundColor: ['#d32f2f', '#ef5350', '#f48fb1', '#ffab91', '#b39ddb', '#90caf9', '#80cbc4', '#aed581']
    }]
  };

  const requestChart = {
    labels: ['Pending', 'Approved', 'Reserved', 'Issued'],
    datasets: [{
      label: t('requestWorkflow'),
      data: [data.pendingRequests, data.approvedRequests, 8, 4],
      backgroundColor: ['#ef5350', '#66bb6a', '#42a5f5', '#ffb74d']
    }]
  };

  return (
    <>
      <div className="panel chart-panel">
        <h3>{t('monthlyDonations')}</h3>
        <Line data={chartData} />
      </div>
      <div className="panel chart-panel">
        <h3>{t('bloodGroupInventory')}</h3>
        <Bar data={inventoryChart} />
      </div>
      <div className="panel chart-panel">
        <h3>{t('requestWorkflow')}</h3>
        <Doughnut data={requestChart} />
      </div>
    </>
  );
}
