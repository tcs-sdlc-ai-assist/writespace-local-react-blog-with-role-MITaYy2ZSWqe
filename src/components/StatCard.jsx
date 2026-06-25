import PropTypes from 'prop-types';

const colorClasses = {
  violet: 'bg-violet-100 text-violet-700 border-violet-200',
  indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  green: 'bg-green-100 text-green-700 border-green-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
};

const iconBgClasses = {
  violet: 'bg-violet-200 text-violet-800',
  indigo: 'bg-indigo-200 text-indigo-800',
  green: 'bg-green-200 text-green-800',
  blue: 'bg-blue-200 text-blue-800',
  red: 'bg-red-200 text-red-800',
  yellow: 'bg-yellow-200 text-yellow-800',
  gray: 'bg-gray-200 text-gray-800',
};

/**
 * Reusable stat card component for the admin dashboard.
 * Displays a label, value, and icon with Tailwind styling.
 * @param {Object} props
 * @param {string} props.title - the label for the stat
 * @param {string|number} props.value - the stat value to display
 * @param {string} props.icon - emoji or text icon to display
 * @param {'violet'|'indigo'|'green'|'blue'|'red'|'yellow'|'gray'} [props.color='indigo'] - color theme
 * @returns {JSX.Element}
 */
function StatCard({ title, value, icon, color = 'indigo' }) {
  const cardClass = colorClasses[color] || colorClasses.indigo;
  const iconClass = iconBgClasses[color] || iconBgClasses.indigo;

  return (
    <div
      className={`${cardClass} border rounded-xl p-5 flex items-center gap-4 shadow-sm transition-shadow hover:shadow-md`}
    >
      <div
        className={`${iconClass} w-12 h-12 rounded-full inline-flex items-center justify-center flex-shrink-0 text-xl`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-medium opacity-75">{title}</span>
        <span className="text-2xl font-bold">{value}</span>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.string.isRequired,
  color: PropTypes.oneOf(['violet', 'indigo', 'green', 'blue', 'red', 'yellow', 'gray']),
};

export { StatCard };
export default StatCard;