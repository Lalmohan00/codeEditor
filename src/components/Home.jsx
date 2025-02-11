// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { useSearchParams } from "react-router-dom";
// import { addToPastes, updateToPastes } from "../redux/pasteSlice";

// const Home = () => {
//     const [title, setTitle] = useState("");
//     const [value, setValue] = useState("");
//     const [searchParams, setSearchParams] = useSearchParams();
//     const pasteId = searchParams.get("pasteId");
//     const dispatch = useDispatch();
//     const allPastes = useSelector((state) => state.paste.pastes);

//     function createPaste() {
//         const paste = {
//             title: title,
//             content: value,
//             _id: pasteId || Date.now().toString(36),
//             createdAt: new Date().toISOString(),
//         };

//         if (pasteId) {
//             // Update paste
//             dispatch(updateToPastes(paste));
//         } else {
//             // Create paste
//             dispatch(addToPastes(paste));
//         }

//         // After creation or update
//         setTitle("");
//         setValue("");
//         setSearchParams({});
//     }

//     useEffect(() => {
//         if (pasteId) {
//             const paste = allPastes.find((paste) => paste._id === pasteId);
//             setTitle(paste.title);
//             setValue(paste.content);
//         }
//     }, [pasteId, allPastes]);

//     return (
//         <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-purple-200 p-6 flex justify-center items-center">
//             <div className="max-w-3xl w-full bg-white shadow-xl rounded-lg overflow-hidden">
//                 <header className="bg-gradient-to-r from-blue-500 to-purple-500 text-white py-6 px-8 text-center">
//                     <h1 className="text-3xl font-bold">
//                         {pasteId ? "Update Your Paste" : "Create a New Paste"}
//                     </h1>
//                 </header>
//                 <div className="p-8">
//                     <div className="mb-6">
//                         <label className="block text-lg font-semibold text-gray-700 mb-2">
//                             Title
//                         </label>
//                         <input
//                             className="w-full p-4 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                             type="text"
//                             placeholder="Enter your title"
//                             value={title}
//                             onChange={(e) => setTitle(e.target.value)}
//                         />
//                     </div>
//                     <div className="mb-6">
//                         <label className="block text-lg font-semibold text-gray-700 mb-2">
//                             Content
//                         </label>
//                         <textarea
//                             className="w-full p-4 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                             placeholder="Write your content here..."
//                             value={value}
//                             onChange={(e) => setValue(e.target.value)}
//                             rows={8}
//                         />
//                     </div>
//                     <button
//                         onClick={createPaste}
//                         className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
//                     >
//                         {pasteId ? "Update Paste" : "Create Paste"}
//                     </button>
//                 </div>
//                 <footer className="bg-gray-100 text-gray-500 text-center py-4">
//                     <p>Made with ❤️ for your ideas</p>
//                 </footer>
//             </div>
//         </div>
//     );
// };

// export default Home;


// <-----------------Above code Sahi kam kar raha hai nichhe mai code editor banane ki kosis kar raha hu----------------------->


import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { addToPastes, updateToPastes } from "../redux/pasteSlice";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";
import { ResizableBox } from "react-resizable";
import "react-resizable/css/styles.css";

const Home = () => {
    const [title, setTitle] = useState("");
    const [value, setValue] = useState("");
    const [language, setLanguage] = useState("javascript");
    const [searchParams, setSearchParams] = useSearchParams();
    const pasteId = searchParams.get("pasteId");
    const dispatch = useDispatch();
    const allPastes = useSelector((state) => state.paste.pastes);

    // Create or update paste
    function createPaste() {
        const paste = {
            title: title,
            content: value,
            _id: pasteId || Date.now().toString(36),
            createdAt: new Date().toISOString(),
        };

        if (pasteId) {
            // Update paste
            dispatch(updateToPastes(paste));
        } else {
            // Create paste
            dispatch(addToPastes(paste));
        }

        // After creation or update, reset form
        setTitle("");
        setValue("");
        setSearchParams({});
    }

    // Effect to load paste content if editing
    useEffect(() => {
        if (pasteId) {
            const paste = allPastes.find((paste) => paste._id === pasteId);
            setTitle(paste.title);
            setValue(paste.content);
        }
    }, [pasteId, allPastes]);

    // Function to get the selected language mode for CodeMirror
    const getLanguageMode = () => {
        switch (language) {
            case "python":
                return python();
            case "java":
                return java();
            default:
                return javascript();
        }
    };

    // Reset the editor content when language changes
    const handleLanguageChange = (e) => {
        setLanguage(e.target.value);
        setValue("");  // Clear content when language is changed
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-purple-200 p-6 flex justify-center items-center">
            <div className="max-w-3xl w-full bg-white shadow-xl rounded-lg overflow-hidden">
                <header className="bg-gradient-to-r from-blue-500 to-purple-500 text-white py-6 px-8 text-center">
                    <h1 className="text-3xl font-bold">
                        {pasteId ? "Update Your Paste" : "Create a New Paste"}
                    </h1>
                </header>
                <div className="p-8">
                    <div className="mb-6">
                        <label className="block text-lg font-semibold text-gray-700 mb-2">
                            Title
                        </label>
                        <input
                            className="w-full p-4 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            type="text"
                            placeholder="Enter your title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* CodeMirror Container with language selector */}
                    <div className="relative mb-6">
                        <label className="block text-lg font-semibold text-gray-700 mb-2">
                            Content
                        </label>

                        {/* Language Selector inside the CodeMirror editor */}
                        <select
                            className="absolute top-2 right-2 p-2 bg-white border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500"
                            value={language}
                            onChange={handleLanguageChange}
                        >
                            <option value="javascript">JavaScript</option>
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                        </select>

                        <ResizableBox
                            width={700}
                            height={200}
                            minConstraints={[400, 100]}
                            maxConstraints={[800, 400]}
                            axis="both"
                        >
                            <CodeMirror
                                value={value}
                                height="200px"
                                extensions={[getLanguageMode()]}
                                theme={oneDark}
                                onChange={(editorValue) => setValue(editorValue)}
                                style={{
                                    display: 'block',
                                    textAlign: 'left', // Ensures content starts from the left
                                }}
                            />
                        </ResizableBox>
                    </div>

                    <button
                        onClick={createPaste}
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
                    >
                        {pasteId ? "Update Paste" : "Create Paste"}
                    </button>
                </div>
                <footer className="bg-gray-100 text-gray-500 text-center py-4">
                    <p>Made with ❤️ by Lalmohan</p>
                </footer>
            </div>
        </div>
    );
};

export default Home;
