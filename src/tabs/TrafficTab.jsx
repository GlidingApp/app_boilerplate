import { Space, Table, Tag, Typography } from "antd";
import { useEffect, useState } from "react";
import { gliding } from "../../glidingConnector/index.js";
import { JsonView } from "../components/JsonView.jsx";

/** Every message that went over the wire, in order. The init message carries the MessagePort, which is not shown. */
export function TrafficTab() {
  const [traffic, setTraffic] = useState(gliding.traffic());

  // the connector keeps the log and tells us about every new message, the returned function stops listening
  useEffect(() => gliding.onTraffic(() => setTraffic(gliding.traffic())), []);

  const rows = traffic.slice().reverse();

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Typography.Title level={5} style={{ marginTop: 0 }}>
        Raw traffic:
      </Typography.Title>
      <p style={{ margin: 0 }}>
        <Tag color="blue">out</Tag> from your app to GlidingApp
        <Tag color="green" style={{ marginLeft: 24 }}>
          in
        </Tag>{" "}
        from GlidingApp to your app.
      </p>
      <Table
        size="small"
        pagination={{ pageSize: 20, hideOnSinglePage: true }}
        rowKey="id"
        dataSource={rows}
        columns={[
          { title: "#", dataIndex: "id", width: 60 },
          {
            title: "Time",
            dataIndex: "at",
            render: (at) => at.toLocaleTimeString(),
            width: 100,
          },
          {
            title: "",
            dataIndex: "direction",
            width: 70,
            render: (direction) => (
              <Tag color={direction === "out" ? "blue" : "green"}>
                {direction}
              </Tag>
            ),
          },
          {
            title: "Message",
            dataIndex: "message",
            render: (message) => <JsonView value={message} maxHeight={260} />,
          },
        ]}
      />
    </Space>
  );
}
