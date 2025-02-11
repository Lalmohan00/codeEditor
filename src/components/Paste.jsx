import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeFromPastes } from "../redux/pasteSlice";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { FaEdit, FaEye, FaTrashAlt, FaCopy, FaShareAlt, FaCalendarAlt } from "react-icons/fa";
import { ShareSocial } from "react-share-social";

const Paste = () => {
    const pastes = useSelector((state) => state.paste.pastes);
    const dispatch = useDispatch();
    const [searchTerm, setSearchTerm] = useState("");
    const [visibleShareId, setVisibleShareId] = useState(null);

    const filterdata = pastes.filter((paste) =>
        paste.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    function handleDelete(pasteId) {
        dispatch(removeFromPastes(pasteId));
    }

    // Hide social icons on outside click
    useEffect(() => {
        const handleOutsideClick = () => setVisibleShareId(null);
        document.addEventListener("click", handleOutsideClick);
        return () => document.removeEventListener("click", handleOutsideClick);
    }, []);

    const handleShareClick = (e, pasteId) => {
        e.stopPropagation(); // Prevent triggering the outside click listener
        setVisibleShareId(visibleShareId === pasteId ? null : pasteId);
    };

    const truncateContent = (content, limit = 100) => {
        return content.length > limit ? `${content.substring(0, limit)}...` : content;
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">All Pastes</h1>

            <div className="mb-4">
                <input
                    className="p-3 border border-blue-300 rounded w-full shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    type="search"
                    placeholder="Search pastes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="flex flex-col gap-6">
                {filterdata.length > 0 ? (
                    filterdata.map((paste, index) => (
                        <div
                            key={index}
                            className="border p-4 rounded-lg shadow-md bg-white relative hover:shadow-lg transition duration-200"
                        >
                            <div className="font-semibold text-lg text-blue-700 mb-2">
                                {paste.title}
                            </div>
                            <div className="text-gray-600 mb-4">
                                {truncateContent(paste.content, 100)}
                            </div>

                            {/* Icons in the top-right corner */}
                            <div className="absolute top-2 right-4 flex gap-3 text-xl">
                                <button className="text-blue-500">
                                    <Link to={`/?pasteId=${paste?._id}`}>
                                        <FaEdit />
                                    </Link>
                                </button>
                                <button className="text-green-500">
                                    <Link to={`/pastes/${paste?._id}`}>
                                        <FaEye />
                                    </Link>
                                </button>
                                <button
                                    className="text-red-500"
                                    onClick={() => handleDelete(paste?._id)}
                                >
                                    <FaTrashAlt />
                                </button>
                                <button
                                    className="text-orange-500"
                                    onClick={() => {
                                        navigator.clipboard.writeText(paste?.content);
                                        toast.success("Copied to clipboard");
                                    }}
                                >
                                    <FaCopy />
                                </button>
                                <div className="relative">
                                    <button
                                        className="text-purple-500"
                                        onClick={(e) => handleShareClick(e, paste._id)}
                                    >
                                        <FaShareAlt />
                                    </button>
                                    {visibleShareId === paste._id && (
                                        <div
                                            className="absolute top-8 right-0 bg-white border rounded shadow p-2 z-10"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <ShareSocial
                                                url={`http://pastes/${paste._id}`}
                                                socialTypes={[
                                                    "facebook",
                                                    "twitter",
                                                    "linkedin",
                                                    "whatsapp",
                                                ]}
                                                style={{ borderRadius: "10px", overflow: "hidden" }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Date with icon */}
                            <div className="text-sm text-gray-500 flex items-center gap-2 mt-4">
                                <FaCalendarAlt className="text-blue-500" />
                                {new Date(paste.createdAt).toLocaleString()}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center text-gray-500">No pastes found.</div>
                )}
            </div>
        </div>
    );
};

export default Paste;
