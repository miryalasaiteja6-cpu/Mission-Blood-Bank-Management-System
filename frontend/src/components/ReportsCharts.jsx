import { Bar, Doughnut } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function ReportsCharts({ reportData, inventoryData, t }) {
  return (
    <>
      <div className="panel chart-panel">
        <h3>{t('dailyDonationReports')}</h3>
        <Bar data={reportData} />
      </div>
      <div className="panel chart-panel">
        <h3>{t('bloodGroupAvailability')}</h3>
        <Doughnut data={inventoryData} />
      </div>
    </>
  );
}
