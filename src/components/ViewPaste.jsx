// import { useSelector } from "react-redux";
// import { useParams } from "react-router-dom";
// import toast from "react-hot-toast";
// import { FaClipboard } from "react-icons/fa";

// const ViewPaste = () => {
//     const { id } = useParams();
//     const allPastes = useSelector((state) => state.paste.pastes);
//     const filterAllPastes = allPastes.find((p) => p._id === id);

//     const copyToClipboard = () => {
//         navigator.clipboard.writeText(filterAllPastes?.content || "");
//         toast.success("Content copied to clipboard!");
//     };

//     return (
//         <div className="min-h-screen bg-gradient-to-r from-gray-100 to-gray-300 p-6 flex justify-center items-center">
//             <div className="max-w-xl w-full bg-white shadow-lg rounded-lg p-6">
//                 <h1 className="text-2xl font-bold text-gray-700 mb-4 text-center">
//                     View Your Paste
//                 </h1>
//                 <div className="mb-6">
//                     <label className="block text-lg font-semibold text-gray-700 mb-2">
//                         Title
//                     </label>
//                     <input
//                         className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
//                         type="text"
//                         value={filterAllPastes?.title || ""}
//                         disabled
//                     />
//                 </div>
//                 <div className="relative mb-6">
//                     <label className="block text-lg font-semibold text-gray-700 mb-2">
//                         Content
//                     </label>
//                     <textarea
//                         className="w-full p-4 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed resize-none"
//                         value={filterAllPastes?.content || ""}
//                         disabled
//                         rows={10}
//                     />
//                     <button
//                         className="absolute top-4 right-4 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-700 transition duration-300"
//                         onClick={copyToClipboard}
//                         title="Copy to Clipboard"
//                     >
//                         <FaClipboard className="text-lg" />
//                     </button>
//                 </div>
//                 <p className="text-sm text-gray-500 text-center">
//                     Created At: {new Date(filterAllPastes?.createdAt).toLocaleString()}
//                 </p>
//             </div>
//         </div>
//     );
// };

// export default ViewPaste;


// <-----------------Above code Sahi kam kar raha hai nichhe mai code editor banane ki kosis kar raha hu----------------------->
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaClipboard } from "react-icons/fa";
import CodeMirror from "@uiw/react-codemirror";
// import { javascript, python, java } from "@codemirror/lang-javascript"; 
import { oneDark } from "@codemirror/theme-one-dark";

const ViewPaste = () => {
    const { id } = useParams();
    const allPastes = useSelector((state) => state.paste.pastes);
    const filterAllPastes = allPastes.find((p) => p._id === id);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(filterAllPastes?.content || "");
        toast.success("Content copied to clipboard!");
    };

    // Define the language based on the content type
    // const getLanguage = (content) => {
    //     if (content.includes("def ")) return python;
    //     if (content.includes("class ")) return java;
    //     return javascript; // Default to javascript
    // };

    return (
        <div className="min-h-screen bg-gradient-to-r from-gray-100 to-gray-300 p-6 flex justify-center items-center">
            <div className="max-w-xl w-full bg-white shadow-lg rounded-lg p-6">
                <h1 className="text-2xl font-bold text-gray-700 mb-4 text-center">
                    View Your Paste
                </h1>
                <div className="mb-6">
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                        Title
                    </label>
                    <input
                        className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                        type="text"
                        value={filterAllPastes?.title || ""}
                        disabled
                    />
                </div>
                <div className="relative mb-6">
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                        Content
                    </label>
                    <div className="relative mb-6">
                        <CodeMirror
                            value={filterAllPastes?.content || ""}
                            height="300px"
                            // extensions={[getLanguage(filterAllPastes?.content)]}
                            theme={oneDark}
                            editable={false}
                            style={{
                                display: 'block',
                                textAlign: 'left', // Ensures content starts from the left
                            }}
                        />
                        <button
                            className="absolute top-4 right-4 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-700 transition duration-300"
                            onClick={copyToClipboard}
                            title="Copy to Clipboard"
                        >
                            <FaClipboard className="text-lg" />
                        </button>
                    </div>
                </div>
                <p className="text-sm text-gray-500 text-center">
                    Created At: {new Date(filterAllPastes?.createdAt).toLocaleString()}
                </p>
            </div>
        </div>
    );
};

export default ViewPaste;

