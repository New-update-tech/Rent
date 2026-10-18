import useApi from "../../../hook/useApi";

const DocumentRow = ({ title, file }) => {
  const api = useApi();
  return (
    <div className="flex justify-between items-center border rounded-lg p-3">
      <span className="font-medium">{title}</span>

      {file ? (
        <a
          href={`${api.baseURL}/uploads/${file}`}
          target="_blank"
          rel="noreferrer"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          View
        </a>
      ) : (
        <span className="text-red-500">Not Uploaded</span>
      )}
    </div>
  );
};

export default DocumentRow;
