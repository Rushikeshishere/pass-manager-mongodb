import React, { useEffect, useRef, useState } from 'react'
import { ToastContainer, toast, Bounce } from 'react-toastify'
import { v4 as uuidv4 } from 'uuid'

const Manager = () => {

    const ref = useRef()
    const [form, setForm] = useState({ url: "", username: "", password: "" })
    const [passwordArray, setPasswordArray] = useState([])
    const [show, setShow] = useState(false);

    const getPasswords = async () => {
        let req = await fetch("http://localhost:3000/")
        let passwords = await req.json()
        setPasswordArray(passwords)
    }


    useEffect(() => {
        getPasswords()
    }, [])


    const showPassword = () => {

        const togglePassword = () => setShow(!show);

        if (ref.current.src.includes('icons/eyecross.png')) {
            ref.current.src = 'icons/eyeopen.png'
            togglePassword()
        } else if (ref.current.src.includes('icons/eyeopen.png')) {
            ref.current.src = 'icons/eyecross.png'
            togglePassword()
        }

    }

    const savePassword = async () => {

        if (!form.url || !form.username || !form.password) {
            toast.error('Please fill in all fields!');
            return;
        }

        let uuid = uuidv4()

        setPasswordArray([...passwordArray, { ...form, id: uuid }])

        let res = await fetch("http://localhost:3000/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, id: uuid })
        })

        // localStorage.setItem("passwords", JSON.stringify([...passwordArray, { ...form, id: uuid }]))

        setForm({ url: "", username: "", password: "" })

        toast('Password saved successfully!')

    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const copyToClipboard = (text, e) => {

        navigator.clipboard.writeText(text);
        e.target.src = 'icons/copied.png'
        setTimeout(() => {
            e.target.src = 'icons/copy.png'
        }, 1000);

        toast('Copied to clipboard!', {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
            transition: Bounce,
        });

    }

    const deletePassword = async (id) => {

        const filteredPasswords = passwordArray.filter(item => item.id !== id)
        setPasswordArray(filteredPasswords)
        // localStorage.setItem("passwords", JSON.stringify(filteredPasswords))

        let res = await fetch("http://localhost:3000/", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, id })
        })

        toast('Deleted successfully!')

    }

    const editPassword = (id) => {

        // Find the password entry that matches the clicked row
        const passwordToEdit = passwordArray.find(item => item.id === id);

        if (passwordToEdit) {
            deletePassword(passwordToEdit.id); // Remove the old entry from the list

            // Fill the form fields with the selected entry’s details
            setForm({
                url: passwordToEdit.url,
                username: passwordToEdit.username,
                password: passwordToEdit.password
            });

            toast.info("You can now edit and save the updated password.", {
                position: "top-right",
                autoClose: 2000,
                theme: "light",
            });
        }

    };


    return (

        <>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                transition={Bounce}
            />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 p-2 sm:p-4 mx-auto">
                <div className="w-full max-w-sm mx-auto sm:max-w-2xl md:max-w-4xl lg:max-w-6xl">
                    <div className="text-center mb-5">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 mb-2">Password Manager</h2>
                        <p className="text-sm sm:text-base text-slate-600">Securely store and manage your passwords</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-xl p-3 sm:p-4 md:p-6 border border-slate-200">
                        <div className="flex flex-col sm:flex-row sm:justify-between gap-4 mb-6">
                            <h2 className="text-xl sm:text-2xl font-semibold text-slate-800">Add New Password</h2>
                            <div className="flex items-center border border-slate-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all w-full sm:w-auto sm:max-w-xs">
                                <img src="icons/search.png" alt="search" className="w-4 h-4 sm:w-6 sm:h-6 mr-2" />
                                <input
                                    type="text"
                                    className="flex-1 outline-none text-sm sm:text-base"
                                    placeholder="Search passwords..."
                                    onChange={(e) => {
                                        let value = e.target.value.toLowerCase();
                                        let filteredPasswords = JSON.parse(localStorage.getItem("passwords")).filter(item => item.url.toLowerCase().includes(value) || item.username.toLowerCase().includes(value) || item.password.toLowerCase().includes(value));
                                        setPasswordArray(filteredPasswords);
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col gap-4 mb-6">
                            <div className="w-full">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Website URL</label>
                                <input
                                    value={form.url}
                                    onChange={handleChange}
                                    type="text"
                                    className='w-full px-3 py-2 sm:px-4 sm:py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm sm:text-base'
                                    name="url"
                                    id="url"
                                    placeholder='https://example.com'
                                />
                            </div>
                            <div className="w-full">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
                                <input
                                    value={form.username}
                                    onChange={handleChange}
                                    type="text"
                                    className='w-full px-3 py-2 sm:px-4 sm:py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm sm:text-base'
                                    name="username"
                                    id="username"
                                    placeholder='Enter your username'
                                />
                            </div>
                            <div className="w-full">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                                <div className="flex gap-2 items-center">
                                    <input
                                        value={form.password}
                                        onChange={handleChange}
                                        type={show ? "text" : "password"}
                                        className='flex-1 px-3 py-2 sm:px-4 sm:py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm sm:text-base'
                                        name="password"
                                        id="password"
                                        placeholder='Enter your password'
                                    />
                                    <span className="cursor-pointer">
                                        <img
                                            src="../../icons/eyecross.png"
                                            ref={ref}
                                            onClick={showPassword}
                                            className='w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6'
                                        />
                                    </span>
                                </div>
                            </div>
                            <button onClick={savePassword} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors text-sm sm:text-base">
                                Save Password
                            </button>
                        </div>

                        <div className="passwords w-full">
                            <h2 className="mt-6 text-xl sm:text-2xl font-semibold text-slate-800 mb-4 sm:mb-6">Your Passwords</h2>
                            <div className="overflow-x-auto -mx-3 sm:mx-0">
                                <div className="min-w-full inline-block align-middle">
                                    <div className="overflow-hidden border border-gray-200 sm:rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Website</th>
                                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Password</th>
                                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {passwordArray.map((item, index) => (
                                                    <tr key={index} className="hover:bg-gray-50">
                                                        <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                                                            <div className='flex justify-between items-center gap-1 sm:gap-2'>
                                                                <span className="text-xs sm:text-sm text-gray-900 truncate max-w-[80px] sm:max-w-none">{item.url}</span>
                                                                <img src="icons/copy.png" onClick={(e) => copyToClipboard(item.url, e)} alt="copy" className='w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0' />
                                                            </div>
                                                        </td>
                                                        <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                                                            <div className='flex justify-between items-center gap-1 sm:gap-2'>
                                                                <span className="text-xs sm:text-sm text-gray-900 truncate max-w-[80px] sm:max-w-none">{item.username}</span>
                                                                <img src="icons/copy.png" onClick={(e) => copyToClipboard(item.username, e)} alt="copy" className='w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0' />
                                                            </div>
                                                        </td>
                                                        <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                                                            <div className='flex justify-between items-center gap-1 sm:gap-2'>
                                                                <span className="text-xs sm:text-sm text-gray-900 truncate max-w-[80px] sm:max-w-none">{"*".repeat(item.password.length)}</span>
                                                                <img src={"icons/copy.png"} onClick={(e) => copyToClipboard(item.password, e)} alt="copy" className='w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0' />
                                                            </div>
                                                        </td>
                                                        <td className="px-2 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                                                            <div className='flex flex-col sm:flex-row justify-center items-center gap-1 sm:gap-2'>
                                                                <button onClick={() => editPassword(item.id)} className='flex items-center gap-1 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 px-1 sm:px-2 py-1 rounded text-xs font-medium transition-all'>
                                                                    <span className="hidden sm:inline">Edit</span>
                                                                    <img src="icons/edit.gif" alt="edit" className='w-4 h-4 sm:w-5 sm:h-5' />
                                                                </button>
                                                                <button onClick={() => deletePassword(item.id)} className='flex items-center gap-1 cursor-pointer bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-1 sm:px-2 py-1 rounded text-xs font-medium transition-all'>
                                                                    <span className="hidden sm:inline">Delete</span>
                                                                    <img src="icons/delete.gif" alt="delete" className='w-4 h-4 sm:w-5 sm:h-5' />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Manager
