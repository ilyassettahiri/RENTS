import React, { useRef } from "react";


import ReactQuill from "react-quill";


import "react-quill/dist/quill.snow.css";

import MDEditorRoot from "components/MDEditor/MDEditorRoot";


import { useSoftUIController } from "context";
import { useTranslation } from "react-i18next";

function MDEditor(props) {
  const quillRef = useRef(null);
  const { t } = useTranslation();

  const [controller] = useSoftUIController();
  const { darkMode } = controller;

  const toolbarOptions = [
    [{ header: [3, 4, 5, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ align: [] }],
    ["clean"], // remove formatting button
  ];

  


  return (
    <MDEditorRoot
      ownerState={{
        darkMode,
        // the text-style menu (Quill writes "Normal", "Heading 3"... in English with CSS)
        headerLabels: { normal: t("Normal text"), 3: t("Large heading"), 4: t("Heading"), 5: t("Subheading") },
      }}
    >
      <ReactQuill theme="snow" placeholder={t("Write something...")}  {...props} 

      ref={quillRef}
      
      modules={{ toolbar: toolbarOptions }}
      />
    </MDEditorRoot>
  );
}

export default MDEditor;