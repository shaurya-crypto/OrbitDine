"use client";

import { useEffect } from "react";
import styles from "@/styles/components/Loader.module.scss";

export default function Loader() {
  useEffect(() => {
    document.body.style.backgroundColor = "#ffffff";

    const timer = setTimeout(() => {
      document.querySelector(`.${styles.loader}`)?.classList.add(styles["fade-out"]);
    }, 3000);

    return () => {
      clearTimeout(timer);
      document.body.style.backgroundColor = "";
    };
  }, []);

  return (
    <div className={styles.loader}>
      <img src="/images/loader.gif" alt="loader" />
    </div>
  );
}
